// jobs.js — WO-007 JOBS v1: trike shifts, depot runs, errand board.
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

// ---------------------------------------------------------------- dials

export const JOBS_DIALS = {
  pixelsPerMeter: 8,          // world scale (matches TRANSIT_CONFIG)
  walkPxPerSec: 111,          // §3.4 walk 5 km/h at 8 px/m
  trikePxPerSec: 200,         // dial: trike cruise on the twin's streets
  arriveRadiusPx: 4,          // dial: leg endpoint snap distance
  // trike fares
  fareBaseCents: 300,         // dial: flag fall
  farePerMeterCents: 1.2,     // dial: distance rate
  fareTipChance: 0.25,        // dial: passenger tips
  fareTipFrac: 0.20,          // dial: tip as a fraction of the fare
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
  // status gates (spec §3.2)
  unlockTier: { errand: 'T0', depot: 'T0', trike: 'T1' },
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

  const receipts = [];
  const active = [];
  let seq = 0;
  let nowSec = 0;

  const tierOk = (character, kind) =>
    TIER_ORDER.indexOf(character.tier) >= TIER_ORDER.indexOf(dials.unlockTier[kind]);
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
      if (job.leg.done) finishPhase(job);
    } else {
      job.leg = null; job.dwellLeft = ph.dwell || 0;
      if (job.dwellLeft <= 0) finishPhase(job);
    }
  }
  function finishPhase(job) {
    const ph = job.phases[job.phaseIdx];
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
        { route: fare.ride, speed: dials.trikePxPerSec, onDone(j) {
          const tipCents = rng() < dials.fareTipChance ? Math.round(f.fareCents * dials.fareTipFrac) : 0;
          const paid = f.fareCents + tipCents;
          j.character.cash += paid;
          j.data.faresDone += 1; j.data.shiftCents += paid;
          record(j, {
            source: 'trike-fare', cashHandled: paid, paidCents: paid,
            fareCents: f.fareCents, tipCents, passenger: f.passenger,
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
      const split = depotPayoutPlaceholder(grossCents, dials);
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

  return {
    dials, receipts, board,
    refreshBoard, startErrand, startTrikeShift, startDepotRun, update,
    activeJobs: () => active.filter((j) => j.state !== 'done'),
    cashHandledTotal: () => receipts.reduce((sum, r) => sum + (r.cashHandled || 0), 0),
  };
}
