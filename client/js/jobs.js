// jobs.js — WO-007 JOBS v1: trike shifts, depot runs, errand board.
// Closure Lane A: THE FULL JOB SYSTEM — every kind the spec's
// unlock lists name is a real loop here: errands + depot (T0),
// trike shifts + paper routes (T1), commissions (T2, dealt to
// a board, faction effects on the receipt), crew jobs (T3,
// behind the dials' DEALERS faction gate via Factions.checkGate
// against the host-supplied governor).
//
// The three Phase 0 work loops (spec §3.2: errands + depot at T0,
// trike shifts at T1). Each loop is a small state machine riding the
// twin's street graph: legs are routes between graph nodes, the job
// advances a position along the route polyline, and completion pays
// the character and writes a receipt.
//
// Cash-handled accounting goes to receipts (dev-plan WO-007): every
// completion receipt carries `governorTransition` in the exact shape
// the WO-005 governor folds — { type:'cash-handled', data:{ amount,
// source, jobId } } — so the coordinator wiring can propose it
// verbatim and the status ladder sees the money move (§3.2).
//
// DEPOT BOUNDARY (read this before touching the money): the depot
// accounting core is Lane D's U-016. `depotPayoutPlaceholder` below
// is the explicitly-marked placeholder binding that core will
// replace — a small local function implementing ONLY the dev plan's
// locked split vectors (1000¢→690/210/100 family), is_simulated
// always true. It is not a second accounting system: no ledger, no
// state, one pure function with one call site (the depot loop).
//
// Gates: G1 no invariant touched (offline, single-player). G2 zero
// polling — update(dt) is driven by the host loop / test harness.
// G3 every number below is a dial. G4 manual section is drafted in
// receipts/WO-007-laneC.md.
//
import { depotPayout } from './depot.js';
import { Factions } from './systems/factions.js';
import { DTES_DATA } from './dtes-places.js';

// CHANCE-DOCTRINE (docs/CHANCE-DOCTRINE.md, binding): the fare tip
// is NOT rolled. Wave 3 shipped a flat `rng() < fareTipChance`
// output roll — deleted in the Wave 4 tip fix. The tip now EMERGES
// from the ride the player actually drove: computeTipCents() is a
// pure deterministic function of the ride metrics the trike loop
// produces (elapsed vs expected time, collision/hit events,
// travelled vs routed distance). Same ride in, same tip out; the
// fare receipt itemizes the tip so the player sees why.

// ---------------------------------------------------------------- dials

export const JOBS_DIALS = {
  pixelsPerMeter: DTES_DATA.meta.pixelsPerMeter, // the world's one scale (32) — read from
                              // DTES_DATA.meta like v1-rides.js/map.js; no second constant
                              // lives here (was a hardcoded 8 from the dead frame, which
                              // read every route as 4× its true metres — receipts/JOBS-SCALE-FIX.md)
  walkPxPerSec: 44.44,        // §3.4 walk 5 km/h at the world scale: 5 km/h
                              // = 25/18 m/s ≈ 1.3889 m/s × 32 px/m = 44.44 px/s
                              // (exact 400/9 ≈ 44.444). Was 111 px/s = 3.47 m/s
                              // ≈ 12.5 km/h — receipts/JOBS-DIALS-FRAME.md
  trikePxPerSec: 200,         // dial: trike cruise on the twin's streets
  arriveRadiusPx: 4,          // dial: leg endpoint snap distance
  // trike fares
  fareBaseCents: 300,         // dial: flag fall
  farePerMeterCents: 1.2,     // dial: distance rate
  // tips emerge from the ride (CHANCE-DOCTRINE — no tip roll)
  tipMaxFrac: 0.30,           // dial: a perfect ride tips this share of the fare
  tipWeightFast: 1,           // dial: on-time score weight
  tipWeightClean: 2,          // dial: collision-free score weight
  tipWeightDirect: 1,         // dial: on-route score weight
  tipCollisionPenalty: 0.34,  // dial: clean score lost per collision
  tipHitPenalty: 0.50,        // dial: clean score lost per hit taken
  faresPerShift: 3,           // dial: fares that make a shift
  boardDwellSec: 3,           // dial: passenger climbing aboard
  // errands
  errandPayBaseCents: 150,    // dial
  errandPayPerMeterCents: 0.5, // dial: on the carry leg
  errandBoardSize: 4,         // dial: postings on the board
  // depot
  containerRateCents: 10,     // dial: BC deposit per accepted container
  containersMinPerStop: 18,   // dial: a bin/alley stop yields…
  containersMaxPerStop: 46,   // dial: …up to this many
  depotCapacity: 240,         // dial: containers one run can haul
  collectDwellSec: 5,         // dial: loading a stop
  countDwellSec: 6,           // dial: the depot counts before it pays
  baseRejectFrac: 0.06,       // dial: typical crushed/contaminated share
  rejectReviewFrac: 0.20,     // >20% rejects → review, payout held (U-014)
  splitCustomer: 0.69,        // LOCKED split (dev-plan WO-007 vectors)
  splitDriver: 0.21,          // house share is the remainder — the
                              // three shares always sum to the gross
  // paper routes (T1 unlock, spec §3.2)
  paperStopsPerRoute: 4,      // dial: drops that make a route
  paperPayPerStopCents: 60,   // dial: per delivered paper
  paperRouteBonusCents: 100,  // dial: finishing the whole route
  paperDwellSec: 2,           // dial: the box takes the paper
  // commissions (T2 unlock): faction work, dealt to a board
  commissionPayBaseCents: 400,   // dial
  commissionPayPerMeterCents: 1.0, // dial: on the carry leg
  commissionBoardSize: 3,        // dial: offers standing at once
  // crew jobs (T3 unlock + the DEALERS gate below)
  crewPickupStops: 2,         // dial: crew members to collect
  crewPayBaseCents: 800,      // dial
  crewPayPerMeterCents: 0.8,  // dial: on the whole route
  crewBoardDwellSec: 3,       // dial: a crew member climbs on
  crewWorkDwellSec: 8,        // dial: the work itself, on site
  // status gates (spec §3.2): tier per kind, plus faction
  // gates by dials gate id (factions.js checkGate reads the
  // gate definitions from the dial sheet — DEALERS ≥ 30 for
  // crew work is the shipped 'job:crew-work' gate).
  unlockTier: {
    errand: 'T0', depot: 'T0', trike: 'T1',
    'paper-route': 'T1', commission: 'T2', 'crew-job': 'T3',
  },
  gateId: { 'crew-job': 'job:crew-work' },
};

const TIER_ORDER = ['T0', 'T1', 'T2', 'T3', 'T4'];
const PASSENGERS = ['Nadia', 'Old Tom', 'Priya', 'Marcus', 'June', 'Eddie', 'Rosa', 'Sam'];
const ERRAND_ITEMS = ['a parcel', 'a prescription', 'a hot lunch', 'a set of keys', 'a toolbox', 'a stack of papers', 'a phone charger', 'a bag of cans'];

// ------------------------------------------------------- street graph

// nodes: [{ id, x, y }] in world px. edges: [[idA, idB], …] — the
// twin's streets, undirected; weight is the px distance.
export function createStreetGraph(nodes, edges) {
  const byId = new Map(nodes.map((n) => [n.id, n]));
  const adj = new Map(nodes.map((n) => [n.id, []]));
  for (const [a, b] of edges) {
    const na = byId.get(a); const nb = byId.get(b);
    if (!na || !nb) throw new Error(`street graph edge names an unknown node: ${a}-${b}`);
    const w = Math.hypot(nb.x - na.x, nb.y - na.y);
    adj.get(a).push({ to: b, w });
    adj.get(b).push({ to: a, w });
  }
  return { byId, adj };
}

// Dijkstra shortest route. Returns { nodeIds, points, distancePx }
// or null when the twin doesn't connect the two nodes.
export function findRoute(graph, fromId, toId) {
  if (!graph.byId.has(fromId) || !graph.byId.has(toId)) return null;
  const dist = new Map([[fromId, 0]]);
  const prev = new Map();
  const open = new Set(graph.byId.keys());
  while (open.size) {
    let cur = null; let best = Infinity;
    for (const id of open) { const d = dist.get(id); if (d !== undefined && d < best) { best = d; cur = id; } }
    if (cur === null) break;
    if (cur === toId) break;
    open.delete(cur);
    for (const { to, w } of graph.adj.get(cur)) {
      const nd = best + w;
      if (nd < (dist.get(to) ?? Infinity)) { dist.set(to, nd); prev.set(to, cur); }
    }
  }
  if (!dist.has(toId)) return null;
  const nodeIds = [toId];
  while (nodeIds[0] !== fromId) nodeIds.unshift(prev.get(nodeIds[0]));
  return { nodeIds, points: nodeIds.map((id) => graph.byId.get(id)), distancePx: dist.get(toId) };
}

// ------------------------------------------------- depot payout (U-016
// placeholder — see the boundary note in the header)

// LOCKED test vectors (brainstorm U-014, dev-plan WO-007):
//   1000¢ → 690/210/100 · 333¢ → 229/69/35 · 600¢ → 414/126/60
//   10000¢ → 6900/2100/1000
// Customer and driver shares floor; the house takes the remainder,
// so the split always sums to the gross to the cent. Shares are
// computed in basis points (integer math): 0.69 has no exact float
// form (600 × 0.69 = 413.999…), and the locked vectors are
// decimal-exact — float math fails 600¢ and 10000¢.
export function depotPayoutPlaceholder(grossCents, dials = JOBS_DIALS) {
  const gross = Math.max(0, Math.floor(grossCents));
  const share = (frac) => Math.floor((gross * Math.round(frac * 10000)) / 10000);
  const customer = share(dials.splitCustomer);
  const driver = share(dials.splitDriver);
  return { customer, driver, house: gross - customer - driver, is_simulated: true };
}

// ------------------------------------------------- the tip (emergent)

// The tip is a pure function of the ride that actually happened.
// metrics: { expectedSec, elapsedSec, collisions, hits, routedPx,
// travelledPx } — expected/routed come from the routed leg; elapsed
// and travelled are what the ride really took (the loop measures
// the on-rails ride; the host wiring reports the player's real
// detours, stalls, and impacts via reportRideMetrics). Three
// scores, each 0..1, weighted by dials; the tip pool is the fare
// times tipMaxFrac. The components are itemized so they always sum
// to the tip paid — the rounding drift lands on the largest
// component. No randomness anywhere in this function.
export function computeTipCents(metrics, fareCents, dials = JOBS_DIALS) {
  const clamp01 = (v) => Math.min(1, Math.max(0, v));
  const r3 = (v) => Math.round(v * 1000) / 1000;
  const fast = metrics.elapsedSec > 0 ? clamp01(metrics.expectedSec / metrics.elapsedSec) : 1;
  const clean = clamp01(1
    - (metrics.collisions || 0) * dials.tipCollisionPenalty
    - (metrics.hits || 0) * dials.tipHitPenalty);
  const direct = metrics.travelledPx > 0 ? clamp01(metrics.routedPx / metrics.travelledPx) : 1;
  const wF = dials.tipWeightFast; const wC = dials.tipWeightClean; const wD = dials.tipWeightDirect;
  const W = wF + wC + wD;
  const pool = fareCents * dials.tipMaxFrac;
  const raw = {
    fast: pool * (wF * fast) / W,
    clean: pool * (wC * clean) / W,
    direct: pool * (wD * direct) / W,
  };
  const total = Math.round(raw.fast + raw.clean + raw.direct);
  const components = { fast: Math.round(raw.fast), clean: Math.round(raw.clean), direct: Math.round(raw.direct) };
  const drift = total - (components.fast + components.clean + components.direct);
  if (drift !== 0) {
    const biggest = ['fast', 'clean', 'direct'].reduce((a, b) => (raw[b] > raw[a] ? b : a));
    components[biggest] += drift;
  }
  return {
    total, components,
    quality: r3(W > 0 ? (wF * fast + wC * clean + wD * direct) / W : 0),
    scores: { fast: r3(fast), clean: r3(clean), direct: r3(direct) },
  };
}

// ------------------------------------------------------------ job legs

// A leg is one route ridden at one speed. advance(dt) moves the
// position along the polyline; done when the endpoint is reached.
function createLeg(route, speedPxPerSec) {
  return {
    points: route.points, totalPx: route.distancePx, speed: speedPxPerSec,
    coveredPx: 0, seg: 0, segCovered: 0,
    x: route.points[0].x, y: route.points[0].y, done: route.points.length < 2 || route.distancePx === 0,
    advance(dt) {
      if (this.done) return;
      let budget = this.speed * dt;
      while (budget > 0 && !this.done) {
        const a = this.points[this.seg]; const b = this.points[this.seg + 1];
        const segLen = Math.hypot(b.x - a.x, b.y - a.y);
        const step = Math.min(budget, segLen - this.segCovered);
        this.segCovered += step; this.coveredPx += step; budget -= step;
        const t = segLen === 0 ? 1 : this.segCovered / segLen;
        this.x = a.x + (b.x - a.x) * t; this.y = a.y + (b.y - a.y) * t;
        if (this.segCovered >= segLen - 1e-9) {
          this.seg += 1; this.segCovered = 0;
          if (this.seg >= this.points.length - 1) { this.done = true; this.x = b.x; this.y = b.y; }
        }
      }
    },
  };
}

// ---------------------------------------------------------- job system

export function createJobSystem(options = {}) {
  const dials = { ...JOBS_DIALS, ...(options.dials || {}) };
  const graph = options.graph;
  if (!graph) throw new Error('createJobSystem needs a street graph');
  const rng = options.rng || Math.random;
  const places = options.places || [...graph.byId.values()].map((n) => ({ node: n.id, name: n.id }));
  // The governor, when the host supplies one, is the faction
  // gate's evidence: gated kinds read their gate through
  // Factions.checkGate(governor, gateId). Without one, a
  // gated kind refuses 'gate-unverifiable' — a gate that
  // cannot be checked does not stand open.
  const governor = options.governor || null;

  const receipts = [];
  const active = [];
  let seq = 0;
  let nowSec = 0;

  const tierOk = (character, kind) =>
    TIER_ORDER.indexOf(character.tier) >= TIER_ORDER.indexOf(dials.unlockTier[kind]);
  const gateCheck = (kind) => {
    const gateId = dials.gateId ? dials.gateId[kind] : null;
    if (!gateId) return { open: true };
    if (!governor) return { open: false, code: 'gate-unverifiable', gate: gateId };
    const verdict = Factions.checkGate(governor, gateId);
    return verdict.open ? { open: true } : { open: false, code: 'gate-closed', gate: gateId, verdict };
  };
  // Deal n distinct places from the seeded rng — the offer
  // is dealt face-up (CHANCE DOCTRINE: generation is dealt,
  // pay is derived; nothing here rolls an outcome).
  const dealPlaces = (count, excludeNodes = []) => {
    const pool = places.filter((p) => !excludeNodes.includes(p.node));
    const dealt = [];
    const seen = new Set();
    let guard = 0;
    while (dealt.length < Math.min(count, pool.length) && guard < 64) {
      guard += 1;
      const candidate = pick(pool);
      if (seen.has(candidate.node)) continue;
      seen.add(candidate.node);
      dealt.push(candidate);
    }
    return dealt;
  };
  const pick = (arr) => arr[Math.floor(rng() * arr.length) % arr.length];
  const otherPlace = (notNode) => {
    const pool = places.filter((p) => p.node !== notNode);
    return pick(pool.length ? pool : places);
  };

  function record(job, fields) {
    const receipt = {
      jobId: job.id, kind: job.kind, at: Math.round(nowSec * 100) / 100,
      character: job.character.name, ...fields,
    };
    if (fields.cashHandled) {
      receipt.governorTransition = {
        type: 'cash-handled',
        data: { amount: fields.cashHandled, source: fields.source || job.kind, jobId: job.id },
      };
    }
    receipts.push(receipt);
    return receipt;
  }

  function baseJob(kind, character) {
    seq += 1;
    return {
      id: `${kind}-${seq}`, kind, character, state: 'working',
      phases: [], phaseIdx: 0, leg: null, dwellLeft: 0,
      distancePx: 0, pos: null, data: {},
    };
  }

  // phases: [{ leg?, speed?, dwell?, onDone(job) }] — the machine
  // walks them in order; a leg phase ends at the route endpoint, a
  // dwell phase ends when its seconds run out.
  function setPhases(job, phases) {
    job.phases = phases; job.phaseIdx = 0;
    armPhase(job);
  }
  function armPhase(job) {
    const ph = job.phases[job.phaseIdx];
    if (!ph) { job.state = 'done'; return; }
    if (ph.route) {
      job.leg = createLeg(ph.route, ph.speed || dials.walkPxPerSec);
      job.pos = { x: job.leg.x, y: job.leg.y };
      if (ph.ride) {
        // Start measuring the ride the tip will be computed from.
        job.data.currentRide = {
          fareNumber: ph.fareRef.number,
          expectedSec: ph.route.distancePx / (ph.speed || dials.trikePxPerSec),
          elapsedSec: 0, collisions: 0, hits: 0, extraSec: 0, extraPx: 0,
          routedPx: ph.route.distancePx, travelledPx: 0,
        };
      }
      if (job.leg.done) finishPhase(job);
    } else {
      job.leg = null; job.dwellLeft = ph.dwell || 0;
      if (job.dwellLeft <= 0) finishPhase(job);
    }
  }
  function finishPhase(job) {
    const ph = job.phases[job.phaseIdx];
    if (ph && ph.ride && job.data.currentRide) {
      // Freeze the ride metrics onto the fare before its onDone
      // computes the tip from them.
      const t = job.data.currentRide;
      ph.fareRef.metrics = {
        expectedSec: t.expectedSec,
        elapsedSec: t.elapsedSec + t.extraSec,
        collisions: t.collisions, hits: t.hits,
        routedPx: t.routedPx, travelledPx: t.travelledPx + t.extraPx,
      };
      job.data.currentRide = null;
    }
    if (ph && ph.onDone) ph.onDone(job);
    job.phaseIdx += 1;
    if (job.phaseIdx >= job.phases.length) { job.state = 'done'; return; }
    armPhase(job);
  }

  // ---------------------------------------------------------- errands

  const board = [];
  function refreshBoard() {
    while (board.length < dials.errandBoardSize) {
      const from = pick(places); const to = otherPlace(from.node);
      const route = findRoute(graph, from.node, to.node);
      if (!route) continue;
      const carryM = route.distancePx / dials.pixelsPerMeter;
      board.push({
        id: `errand-post-${board.length + 1}-${Math.floor(rng() * 1e6)}`,
        item: pick(ERRAND_ITEMS), fromNode: from.node, fromName: from.name,
        toNode: to.node, toName: to.name,
        payCents: dials.errandPayBaseCents + Math.round(dials.errandPayPerMeterCents * carryM),
      });
    }
    return board;
  }

  function startErrand(character, postingId, fromNode) {
    if (!tierOk(character, 'errand')) return { ok: false, code: 'tier-locked', need: dials.unlockTier.errand };
    const idx = board.findIndex((p) => p.id === postingId);
    if (idx < 0) return { ok: false, code: 'no-such-posting' };
    const post = board[idx];
    const toPickup = findRoute(graph, fromNode, post.fromNode);
    const carry = findRoute(graph, post.fromNode, post.toNode);
    if (!toPickup || !carry) return { ok: false, code: 'unroutable' };
    board.splice(idx, 1);
    const job = baseJob('errand', character);
    job.data = { post };
    setPhases(job, [
      { route: toPickup, speed: dials.walkPxPerSec },
      { route: carry, speed: dials.walkPxPerSec, onDone(j) {
        j.character.cash += post.payCents;
        record(j, {
          source: 'errand-pay', cashHandled: post.payCents, paidCents: post.payCents,
          item: post.item, fromName: post.fromName, toName: post.toName,
          distanceM: Math.round((j.distancePx / dials.pixelsPerMeter) * 10) / 10,
        });
      } },
    ]);
    active.push(job);
    refreshBoard();
    return { ok: true, job };
  }

  // ------------------------------------------------------------ trike

  function startTrikeShift(character, fromNode) {
    if (!tierOk(character, 'trike')) return { ok: false, code: 'tier-locked', need: dials.unlockTier.trike };
    const job = baseJob('trike', character);
    job.data = { faresDone: 0, shiftCents: 0, fromNode };
    // The whole shift is generated up front: faresPerShift fares,
    // each chaining from the previous fare's dropoff corner.
    const phases = [];
    let cursor = fromNode;
    for (let n = 0; n < dials.faresPerShift; n += 1) {
      let fare = null;
      for (let attempt = 0; attempt < 8 && !fare; attempt += 1) {
        const pickup = pick(places);
        const drop = otherPlace(pickup.node);
        const toPickup = findRoute(graph, cursor, pickup.node);
        const ride = findRoute(graph, pickup.node, drop.node);
        if (toPickup && ride) fare = { pickup, drop, toPickup, ride };
      }
      if (!fare) break; // the twin can't route another fare — shift ends early
      const rideM = fare.ride.distancePx / dials.pixelsPerMeter;
      const f = {
        passenger: pick(PASSENGERS), pickupName: fare.pickup.name, dropName: fare.drop.name,
        fareCents: dials.fareBaseCents + Math.round(dials.farePerMeterCents * rideM),
        rideM, number: n + 1,
      };
      phases.push(
        { route: fare.toPickup, speed: dials.trikePxPerSec },
        { dwell: dials.boardDwellSec },
        { route: fare.ride, speed: dials.trikePxPerSec, ride: true, fareRef: f, onDone(j) {
          // The tip EMERGES from the measured ride (see
          // computeTipCents) — no roll. The receipt itemizes it:
          // fast / clean / direct cents + the metrics behind them.
          const m = f.metrics || {
            expectedSec: 0, elapsedSec: 0, collisions: 0, hits: 0,
            routedPx: fare.ride.distancePx, travelledPx: fare.ride.distancePx,
          };
          const tip = computeTipCents(m, f.fareCents, dials);
          const paid = f.fareCents + tip.total;
          j.character.cash += paid;
          j.data.faresDone += 1; j.data.shiftCents += paid;
          record(j, {
            source: 'trike-fare', cashHandled: paid, paidCents: paid,
            fareCents: f.fareCents, tipCents: tip.total,
            tipBreakdown: tip.components, tipScores: tip.scores, tipQuality: tip.quality,
            rideMetrics: {
              expectedSec: Math.round(m.expectedSec * 100) / 100,
              elapsedSec: Math.round(m.elapsedSec * 100) / 100,
              collisions: m.collisions, hits: m.hits,
              routedM: Math.round((m.routedPx / dials.pixelsPerMeter) * 10) / 10,
              travelledM: Math.round((m.travelledPx / dials.pixelsPerMeter) * 10) / 10,
            },
            passenger: f.passenger,
            fromName: f.pickupName, toName: f.dropName,
            distanceM: Math.round(f.rideM * 10) / 10, fareNumber: f.number,
          });
        } },
      );
      cursor = fare.drop.node;
    }
    if (!phases.length) return { ok: false, code: 'unroutable' };
    setPhases(job, phases);
    active.push(job);
    return { ok: true, job };
  }

  // ------------------------------------------------------------ depot

  // collectNodes: graph node ids for the bin/alley stops, in route
  // order. rejectFrac: the depot's counted reject share for this
  // run (the world supplies it; default is the dial's typical).
  function startDepotRun(character, fromNode, collectNodes, depotNode, runOptions = {}) {
    if (!tierOk(character, 'depot')) return { ok: false, code: 'tier-locked', need: dials.unlockTier.depot };
    const job = baseJob('depot', character);
    job.data = { containers: 0, stops: [] };
    const phases = [];
    let cursor = fromNode;
    for (const stopNode of collectNodes) {
      const route = findRoute(graph, cursor, stopNode);
      if (!route) return { ok: false, code: 'unroutable', atNode: stopNode };
      phases.push({ route, speed: dials.trikePxPerSec });
      phases.push({ dwell: dials.collectDwellSec, onDone(j) {
        const room = dials.depotCapacity - j.data.containers;
        const found = dials.containersMinPerStop
          + Math.floor(rng() * (dials.containersMaxPerStop - dials.containersMinPerStop + 1));
        const loaded = Math.max(0, Math.min(room, found));
        j.data.containers += loaded;
        j.data.stops.push({ node: stopNode, loaded });
      } });
      cursor = stopNode;
    }
    const toDepot = findRoute(graph, cursor, depotNode);
    if (!toDepot) return { ok: false, code: 'unroutable', atNode: depotNode };
    phases.push({ route: toDepot, speed: dials.trikePxPerSec });
    phases.push({ dwell: dials.countDwellSec, onDone(j) {
      const containers = j.data.containers;
      const rejectFrac = runOptions.rejectFrac ?? dials.baseRejectFrac;
      const rejects = Math.round(containers * rejectFrac);
      const accepted = containers - rejects;
      const grossCents = accepted * dials.containerRateCents;
      const split = depotPayout(grossCents);
      const review = containers > 0 && rejects / containers > dials.rejectReviewFrac;
      // Placeholder earning side: the character runs the route, so
      // the character is credited the DRIVER share. Lane D's U-016
      // core owns the final earning-side decision — flagged in the
      // WO-007 receipt; the receipt carries the full split either
      // way, so re-deciding costs no archaeology.
      const credited = review ? 0 : split.driver;
      j.character.cash += credited;
      record(j, {
        source: 'depot-payout', cashHandled: credited, paidCents: credited,
        heldCents: review ? split.driver : 0,
        status: review ? 'review' : 'paid', is_simulated: true,
        containers, rejects, accepted, grossCents, split,
        stops: j.data.stops.map((s) => ({ ...s })),
        distanceM: Math.round((j.distancePx / dials.pixelsPerMeter) * 10) / 10,
      });
    } });
    setPhases(job, phases);
    active.push(job);
    return { ok: true, job };
  }

  // ------------------------------------------------------ paper route

  // T1 (spec §3.2 'paper-routes'): the RAG's rounds. Stops are
  // dealt face-up at start; each box pays its per-stop rate as
  // the paper lands, and finishing the dealt route pays the
  // completion bonus. One receipt at route end carries the
  // whole handling (per-stop detail inside it).
  function startPaperRoute(character, fromNode) {
    if (!tierOk(character, 'paper-route')) return { ok: false, code: 'tier-locked', need: dials.unlockTier['paper-route'] };
    const stops = dealPlaces(dials.paperStopsPerRoute);
    if (!stops.length) return { ok: false, code: 'unroutable' };
    const routes = [];
    let cursor = fromNode;
    for (const stop of stops) {
      const route = findRoute(graph, cursor, stop.node);
      if (!route) return { ok: false, code: 'unroutable', atNode: stop.node };
      routes.push(route);
      cursor = stop.node;
    }
    const job = baseJob('paper-route', character);
    job.data = { stops: stops.map((s) => s.name), stopsDone: 0 };
    const phases = [];
    stops.forEach((stop, i) => {
      phases.push({ route: routes[i], speed: dials.trikePxPerSec });
      phases.push({ dwell: dials.paperDwellSec, onDone(j) {
        j.data.stopsDone += 1;
        if (j.data.stopsDone === stops.length) {
          const paid = stops.length * dials.paperPayPerStopCents + dials.paperRouteBonusCents;
          j.character.cash += paid;
          record(j, {
            source: 'paper-route-pay', cashHandled: paid, paidCents: paid,
            perStopCents: dials.paperPayPerStopCents, bonusCents: dials.paperRouteBonusCents,
            stops: [...j.data.stops],
            distanceM: Math.round((j.distancePx / dials.pixelsPerMeter) * 10) / 10,
          });
        }
      } });
    });
    setPhases(job, phases);
    active.push(job);
    return { ok: true, job };
  }

  // ------------------------------------------------------ commissions

  // T2 (spec §3.2 'commissions'): faction work dealt to a
  // board, like errands — a named giver, a package, a drop.
  // Pay is derived from the carry distance at deal time. The
  // completion receipt carries the giver's factionAction;
  // the host proposes it to the governor (the dealing /
  // outreach-work / security-shift actions are the dials'
  // own), so a commission moves the meters it names.
  const COMMISSION_GIVERS = [
    { giver: 'Dusty', factionAction: 'dealing' },
    { giver: 'Ana', factionAction: 'outreach-work' },
    { giver: 'Doyle', factionAction: 'security-shift' },
  ];
  const commissions = [];
  function refreshCommissions() {
    while (commissions.length < dials.commissionBoardSize) {
      const from = pick(places); const to = otherPlace(from.node);
      const route = findRoute(graph, from.node, to.node);
      if (!route) continue;
      const carryM = route.distancePx / dials.pixelsPerMeter;
      const giverDef = pick(COMMISSION_GIVERS);
      commissions.push({
        id: `commission-post-${commissions.length + 1}-${Math.floor(rng() * 1e6)}`,
        giver: giverDef.giver, factionAction: giverDef.factionAction,
        fromNode: from.node, fromName: from.name, toNode: to.node, toName: to.name,
        payCents: dials.commissionPayBaseCents + Math.round(dials.commissionPayPerMeterCents * carryM),
      });
    }
    return commissions;
  }

  function startCommission(character, commissionId, fromNode) {
    if (!tierOk(character, 'commission')) return { ok: false, code: 'tier-locked', need: dials.unlockTier.commission };
    const idx = commissions.findIndex((c) => c.id === commissionId);
    if (idx < 0) return { ok: false, code: 'no-such-commission' };
    const def = commissions[idx];
    const toPickup = findRoute(graph, fromNode, def.fromNode);
    const carry = findRoute(graph, def.fromNode, def.toNode);
    if (!toPickup || !carry) return { ok: false, code: 'unroutable' };
    commissions.splice(idx, 1);
    const job = baseJob('commission', character);
    job.data = { def };
    setPhases(job, [
      { route: toPickup, speed: dials.walkPxPerSec },
      { route: carry, speed: dials.walkPxPerSec, onDone(j) {
        j.character.cash += def.payCents;
        record(j, {
          source: 'commission-pay', cashHandled: def.payCents, paidCents: def.payCents,
          factionAction: def.factionAction, giver: def.giver,
          fromName: def.fromName, toName: def.toName,
          distanceM: Math.round((j.distancePx / dials.pixelsPerMeter) * 10) / 10,
        });
      } },
    ]);
    active.push(job);
    refreshCommissions();
    return { ok: true, job };
  }

  // --------------------------------------------------------- crew jobs

  // T3 (spec §3.2 'crew-jobs') behind the dials' faction gate
  // ('job:crew-work', DEALERS ≥ 30): collect the crew, ride to
  // the site, work the dwell, get paid on the whole route.
  function startCrewJob(character, fromNode) {
    if (!tierOk(character, 'crew-job')) return { ok: false, code: 'tier-locked', need: dials.unlockTier['crew-job'] };
    const gate = gateCheck('crew-job');
    if (!gate.open) return { ok: false, code: gate.code, gate: gate.gate, verdict: gate.verdict || null };
    const pickups = dealPlaces(dials.crewPickupStops);
    const site = otherPlace(pickups.length ? pickups[pickups.length - 1].node : fromNode);
    if (!pickups.length || !site) return { ok: false, code: 'unroutable' };
    const routes = [];
    let cursor = fromNode;
    let totalPx = 0;
    for (const stop of [...pickups, site]) {
      const route = findRoute(graph, cursor, stop.node);
      if (!route) return { ok: false, code: 'unroutable', atNode: stop.node };
      routes.push(route);
      totalPx += route.distancePx;
      cursor = stop.node;
    }
    const paid = dials.crewPayBaseCents
      + Math.round(dials.crewPayPerMeterCents * (totalPx / dials.pixelsPerMeter));
    const job = baseJob('crew-job', character);
    job.data = {
      crew: pickups.map((_, i) => PASSENGERS[i % PASSENGERS.length]),
      siteName: site.name, aboard: 0,
    };
    const phases = [];
    pickups.forEach((stop, i) => {
      phases.push({ route: routes[i], speed: dials.trikePxPerSec });
      phases.push({ dwell: dials.crewBoardDwellSec, onDone(j) { j.data.aboard += 1; } });
    });
    phases.push({ route: routes[routes.length - 1], speed: dials.trikePxPerSec });
    phases.push({ dwell: dials.crewWorkDwellSec, onDone(j) {
      j.character.cash += paid;
      record(j, {
        source: 'crew-pay', cashHandled: paid, paidCents: paid,
        crew: [...j.data.crew], siteName: site.name,
        distanceM: Math.round((j.distancePx / dials.pixelsPerMeter) * 10) / 10,
      });
    } });
    setPhases(job, phases);
    active.push(job);
    return { ok: true, job };
  }

  // Host wiring surface for ride quality: while a fare's ride leg
  // is live, the world reports what the ride actually cost —
  // collisions, hits taken, seconds lost (stalls, fumbles), extra
  // px travelled off the routed line. The loop's own on-rails ride
  // reports nothing and measures perfect; a player-driven ride
  // reports the truth and the tip follows it. Returns the live
  // tracker, or null when no ride is being measured.
  function reportRideMetrics(jobId, patch = {}) {
    const job = active.find((j) => j.id === jobId);
    if (!job || !job.data.currentRide) return null;
    const t = job.data.currentRide;
    for (const key of ['collisions', 'hits', 'extraSec', 'extraPx']) {
      if (patch[key]) t[key] += Math.max(0, patch[key]);
    }
    return { ...t };
  }

  // ------------------------------------------------------------- pump

  function update(dt) {
    nowSec += dt;
    const events = [];
    for (const job of active) {
      if (job.state === 'done') continue;
      if (job.leg) {
        const before = job.leg.coveredPx;
        job.leg.advance(dt);
        job.distancePx += job.leg.coveredPx - before;
        job.pos = { x: job.leg.x, y: job.leg.y };
        if (job.data.currentRide) {
          job.data.currentRide.elapsedSec += dt;
          job.data.currentRide.travelledPx = job.leg.coveredPx;
        }
        if (job.leg.done) { events.push({ jobId: job.id, kind: job.kind, event: 'leg-done', phase: job.phaseIdx }); finishPhase(job); }
      } else if (job.dwellLeft > 0) {
        job.dwellLeft -= dt;
        if (job.dwellLeft <= 0) { events.push({ jobId: job.id, kind: job.kind, event: 'dwell-done', phase: job.phaseIdx }); finishPhase(job); }
      }
      if (job.state === 'done') events.push({ jobId: job.id, kind: job.kind, event: 'job-done' });
    }
    return events;
  }

  refreshBoard();
  refreshCommissions();

  return {
    dials, receipts, board, commissions,
    refreshBoard, startErrand, startTrikeShift, startDepotRun, update, reportRideMetrics,
    refreshCommissions, startPaperRoute, startCommission, startCrewJob,
    activeJobs: () => active.filter((j) => j.state !== 'done'),
    cashHandledTotal: () => receipts.reduce((sum, r) => sum + (r.cashHandled || 0), 0),
  };
}
